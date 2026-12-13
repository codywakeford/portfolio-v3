// The world behind the site: the renderer drawing the scene from a camera that follows the page.
// The page tells it where the ground is on screen; everything else follows from that.
import { Renderer } from './render'
import { Scene } from './scene'
import { Frame } from './frame'
import { Loop } from './loop'
import { levels } from './levels'
import type { Build } from './art'

export function World(opts: { canvas: HTMLCanvasElement, ground: () => number | null, rocket: () => Build, still: boolean }) {
	const level = levels[0]
	const renderer = Renderer({ canvas: opts.canvas })
	const scene = Scene({ level: level, rocket: opts.rocket })
	const frame = Frame({ renderer: renderer, scene: scene, ground: opts.ground, still: opts.still })
	const loop = Loop({ tick: frame.draw })
	return {
		renderer: renderer,
		scene: scene,
		loop: loop,
		dispose() {
			loop.stop()
			renderer.dispose()
		},
	}
}

export type World = ReturnType<typeof World>
