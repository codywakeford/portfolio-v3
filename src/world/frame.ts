// One frame of the world behind the page: fit the canvas to the window, place the camera, draw the
// scene as pixel art. The camera sits on the page's ground line, until a flight climbs into the
// bottom third of the screen; then it follows the rocket there, so the sky ahead is in view, and
// shakes when it's told to.
import { Camera } from './camera'
import type { Renderer } from './render'
import type { Scene } from './scene'
import type { Play, Point, Sight } from './play'

const HOLD = 0.72   // how far down the screen a flying rocket is held: in the bottom third, the sky ahead in view
// How far below the window the ground can be and still move the sky, in windows. Further down than this,
// the world takes it as this far: every page, however long, shows the same sky until its ground is near,
// so following a link doesn't move the stars and the Moon. Past the land's tallest ridge, so none shows.
const REACH = 1.5

export function Frame(opts: { renderer: Renderer, scene: Scene, play: Play, ground: () => number | null, still: boolean }) {
	let view = { w: 0, h: 0 }
	// the last frame's camera, before its shake: what the screen's points are
	let held = { ground: 0, centre: 0, ppm: 1 }
	const point: Point = (sx, sy) => ({ x: (sx - held.centre) / held.ppm, y: (held.ground - sy) / held.ppm })
	return {
		point: point,
		// how far the screen reaches from a flying rocket, held where it is
		sight(): Sight {
			const ppm = opts.play.ppm()
			return { up: view.h * HOLD / ppm, down: view.h * (1 - HOLD) / ppm, side: view.w / 2 / ppm }
		},
		draw(t: number) {
			if (view.w !== window.innerWidth || view.h !== window.innerHeight) {
				view = { w: window.innerWidth, h: window.innerHeight }
				opts.renderer.size(view.w, view.h)
			}
			// with no ground on the page, it's far below: the sky alone
			const line = opts.ground()
			const base = line === null ? view.h + 100_000 : Math.min(line, view.h * (1 + REACH))
			let ground = base
			let centre = view.w / 2
			const ppm = opts.play.ppm()
			const focus = opts.play.focus()
			if (focus) {
				ground = Math.max(ground, view.h * HOLD + focus.y * ppm)
				centre = view.w / 2 - focus.x * ppm
			}
			held = { ground: ground, centre: centre, ppm: ppm }
			if (focus) {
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
