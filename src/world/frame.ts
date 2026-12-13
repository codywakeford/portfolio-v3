// One frame of the world behind the page: fit the canvas to the window, place the camera, draw the
// scene as pixel art. The camera sits on the page's ground line, until a flight climbs above the
// middle of the screen; then it follows the rocket, and shakes when it's told to.
import { Camera } from './camera'
import type { Renderer } from './render'
import type { Scene } from './scene'
import type { Play } from './play'

export function Frame(opts: { renderer: Renderer, scene: Scene, play: Play, ground: () => number | null, still: boolean }) {
	let view = { w: 0, h: 0 }
	return {
		draw(t: number) {
			if (view.w !== window.innerWidth || view.h !== window.innerHeight) {
				view = { w: window.innerWidth, h: window.innerHeight }
				opts.renderer.size(view.w, view.h)
			}
			// with no ground on the page, it's far below: the sky alone
			const base = opts.ground() ?? view.h + 100_000
			let ground = base
			let centre = view.w / 2
			const ppm = opts.play.ppm()
			const focus = opts.play.focus()
			if (focus) {
				ground = Math.max(ground, view.h * 0.5 + focus.y * ppm)
				centre = view.w / 2 - focus.x * ppm
				const shake = opts.still ? 0 : focus.shake
				ground += (Math.random() - 0.5) * 2 * shake
				centre += (Math.random() - 0.5) * 2 * shake
			}
			const cam = Camera({ ppm: ppm, ground: ground, centre: centre, view: view, base: base })
			opts.renderer.begin(opts.still ? 0 : t)
			opts.scene.draw(opts.renderer.picture, cam, opts.still ? 0 : t)
			opts.renderer.render()
		},
	}
}
