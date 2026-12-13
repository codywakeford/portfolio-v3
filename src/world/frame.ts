// One frame of the world behind the page: fit the canvas to the window, place the camera on the
// page's ground line, draw the scene, turn it into characters.
import { Camera, PPM } from './camera'
import { brushes } from './brush'
import type { Renderer } from './render'
import type { Scene } from './scene'

export function Frame(opts: { renderer: Renderer, scene: Scene, ground: () => number | null, still: boolean }) {
	const b = brushes(opts.renderer)
	let view = { w: 0, h: 0 }
	return {
		draw(t: number) {
			if (view.w !== window.innerWidth || view.h !== window.innerHeight) {
				view = { w: window.innerWidth, h: window.innerHeight }
				opts.renderer.size(view.w, view.h)
			}
			// with no ground on the page, it's far below: the sky alone
			const ground = opts.ground() ?? view.h + 100_000
			const cam = Camera({ ppm: PPM, ground: ground, centre: view.w / 2, view: view })
			opts.renderer.clear()
			opts.scene.draw(b, cam, opts.still ? 0 : t)
			opts.renderer.render()
		},
	}
}
