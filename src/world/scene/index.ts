// What the world looks like from a camera: the sky, then the land in front of it.
import { Sky } from './sky'
import { Land } from './land'
import type { Level } from '../levels'
import type { Camera } from '../camera'
import type { Picture } from '../picture'
import type { Build } from '../art'

export function Scene(opts: { level: Level, rocket: () => Build }) {
	const sky = Sky({ level: opts.level })
	const land = Land({ level: opts.level, rocket: opts.rocket })
	return {
		sky: sky,
		land: land,
		draw(p: Picture, cam: Camera, t: number) {
			sky.draw(p, cam, t)
			land.draw(p, cam, t)
		},
	}
}

export type Scene = ReturnType<typeof Scene>
