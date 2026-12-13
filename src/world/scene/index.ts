// What the world looks like from a camera: the sky, then the land in front of it.
import { Sky } from './sky'
import { Land } from './land'
import type { Level } from '../levels'
import type { Camera } from '../camera'
import type { Brushes } from '../brush'

export function Scene(opts: { level: Level }) {
	const sky = Sky({ level: opts.level })
	const land = Land({ level: opts.level })
	return {
		sky: sky,
		land: land,
		draw(b: Brushes, cam: Camera, t: number) {
			sky.draw(b, cam, t)
			land.draw(b, cam, t)
		},
	}
}

export type Scene = ReturnType<typeof Scene>
