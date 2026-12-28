// What the world looks like from a camera, back to front: the sky and the lake, the far ridge,
// clouds on the horizon and up the sky, the best line, the far shore and the spit, the launch site,
// the flight, and while it flies, the clouds in front of it and warnings of what's coming. The site
// and the flight are reflected in the lake. A flight that's reached the Moon is seen from there instead.
import { warnings } from './warnings'
import { Sky } from './sky'
import { Land } from './land'
import { Clouds } from './clouds'
import { Craft } from './craft'
import { Site } from './site'
import { weather } from './weather'
import { Arrival } from './arrival'
import { waterline } from './lake'
import { pad } from '../art'
import { squeeze } from '../squeeze'
import { sky as skyAt, type Level } from '../levels'
import type { Theme } from '../themes'
import type { Camera } from '../camera'
import type { Picture } from '../picture'
import type { Play } from '../play'

const BLAST = 70   // m up an engine still stirs the lake
const FADE = 0.8   // s for the sky's clouds to come in on a flight, and go again

export function Scene(opts: { level: Level, theme: Theme, play: Play }) {
	const sky = Sky({ level: opts.level, theme: opts.theme })
	const land = Land({ level: opts.level, theme: opts.theme })
	const clouds = Clouds({ level: opts.level, theme: opts.theme })
	const site = Site({ play: opts.play })
	const craft = Craft()
	const arrival = Arrival({ seed: opts.level.seed })
	// 0 while the page is up, easing to 1 over a flight: how far the sky's clouds have come in
	let up = 0
	let last: number | null = null
	// how hard an engine's blast is meeting the lake, easing so the rings gather and die away
	let stirred = 0
	return {
		sky: sky,
		land: land,
		draw(p: Picture, cam: Camera, t: number) {
			const dt = last === null ? 0 : Math.min(0.1, Math.max(0, t - last))
			last = t
			const flight = opts.play.flight()
			const flying = flight !== null
			if (flight && flight.arrived !== null) return arrival.draw(p, cam, flight.arrived, t)
			const push = Math.max(0, ...(flight?.flames ?? []).map(f => f.power * Math.min(1, f.long / 12) * Math.max(0, 1 - f.y / BLAST)))
			stirred += (push - stirred) * Math.min(1, dt * (push > stirred ? 4 : 1.2))
			sky.draw(p, cam, t, { x: cam.x(flight?.x ?? 0), y: waterline(cam), k: stirred })
			clouds.banks(p, cam, skyAt(opts.level, squeeze.real(Math.max(0, (cam.top() + cam.bottom()) / 2))).air)
			land.back(p, cam, t)
			up = t === 0 ? Number(flying) : Math.min(1, Math.max(0, up + (flying ? dt : -dt) / FADE))
			clouds.sky(p, cam, false, up)
			if (flight) weather.behind(p, cam, flight, t)
			craft.best(p, cam, opts.play.best(), pad(opts.play.pad()).deck)
			land.front(p, cam, t)
			p.mirror(waterline(cam))
			site.draw(p, cam, t)
			if (flight) craft.draw(p, cam, flight, t)
			p.mirror(null)
			land.fore(p, cam, t)
			clouds.sky(p, cam, true, up)
			if (flight) weather.ahead(p, cam, flight, t)
			if (flight) warnings(p, cam, flight, t)
		},
	}
}

export type Scene = ReturnType<typeof Scene>
