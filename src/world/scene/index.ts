// What the world looks like from a camera, back to front: the sky and the lake, the far ridge,
// clouds on the horizon and up the sky, the best line, the far shore and the spit, the launch site,
// the flight, and while it flies, the clouds in front of it and warnings of what's coming. The site
// and the flight are reflected in the lake.
import { warnings } from './warnings'
import { Sky } from './sky'
import { Land } from './land'
import { Clouds } from './clouds'
import { Craft } from './craft'
import { Site } from './site'
import { waterline } from './lake'
import { pad } from '../art'
import type { Level } from '../levels'
import type { Theme } from '../themes'
import type { Camera } from '../camera'
import type { Picture } from '../picture'
import type { Play } from '../play'

const FADE = 0.8   // s for the sky's clouds to go from the page's to the flight's, and back

export function Scene(opts: { level: Level, theme: Theme, play: Play }) {
	const sky = Sky({ level: opts.level, theme: opts.theme })
	const land = Land({ level: opts.level, theme: opts.theme })
	const clouds = Clouds({ seed: opts.level.seed, theme: opts.theme })
	const site = Site({ play: opts.play })
	const craft = Craft()
	// 1 while the page is up, easing to 0 over a flight: the sky's clouds go from the page's to the flight's
	let page = 1
	let last: number | null = null
	return {
		sky: sky,
		land: land,
		draw(p: Picture, cam: Camera, t: number) {
			sky.draw(p, cam, t)
			clouds.banks(p, cam)
			land.back(p, cam, t)
			const dt = last === null ? 0 : Math.min(0.1, Math.max(0, t - last))
			last = t
			const flying = opts.play.flight() !== null
			page = Math.min(1, Math.max(0, page + (flying ? -dt : dt) / FADE))
			clouds.sky(p, cam, false, t === 0 ? (flying ? 0 : 1) : page)
			craft.best(p, cam, opts.play.best(), pad(opts.play.pad()).deck)
			land.front(p, cam, t)
			p.mirror(waterline(cam))
			site.draw(p, cam, t)
			const flight = opts.play.flight()
			if (flight) craft.draw(p, cam, flight, t)
			p.mirror(null)
			land.fore(p, cam, t)
			// clouds in front only while something's flying: over the page they'd cover the words
			if (flight) clouds.sky(p, cam, true)
			if (flight) warnings(p, cam, flight, t)
		},
	}
}

export type Scene = ReturnType<typeof Scene>
