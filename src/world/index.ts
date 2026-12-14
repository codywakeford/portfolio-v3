// The world behind the site: the renderer drawing the scene from a camera that follows the page,
// or the flight. The page says where the ground is; the game being played says the rest.
import { Renderer } from './render'
import { Scene } from './scene'
import { Frame } from './frame'
import { Loop } from './loop'
import { levels } from './levels'
import { THEME } from './themes'
import type { Play } from './play'

export function World(opts: { canvas: HTMLCanvasElement, ground: () => number | null, play: Play, still: boolean }) {
	const level = levels[0]
	// TEMP: 2026-12-14, a 4096 atlas while the landscape's layers are whole-window tiles; the optimising pass shrinks them
	const renderer = Renderer({ canvas: opts.canvas, atlas: 4096 })
	const scene = Scene({ level: level, theme: THEME, play: opts.play })
	const frame = Frame({ renderer: renderer, scene: scene, play: opts.play, ground: opts.ground, still: opts.still })
	// the game steps first, then the frame shows where it got to
	let last: number | null = null
	const loop = Loop({
		tick: t => {
			opts.play.tick(last === null ? 0 : t - last, frame.sight(), frame.point)
			last = t
			frame.draw(t)
		},
	})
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
