// One frame of the world behind the page: fit the canvas to the window, place the camera, draw the
// scene as pixel art. The camera sits on the page's ground line, until a flight climbs into the
// bottom third of the screen; then it follows the rocket there, so the sky ahead is in view, and
// shakes when it's told to.
import { Camera } from './camera'
import type { Renderer } from './render'
import type { Scene } from './scene'
import type { Play, Point, Sight } from './play'

// How far down the screen a flying rocket is held: in the bottom third, the sky ahead in view; on a
// phone a little higher, clear of the thumbs
const HOLD = { wide: 0.72, phone: 0.64 }
const PHONE = 600   // px across, at the most
// How far below the window the ground can be and still move the sky, in windows. Further down than this,
// the world takes it as this far: every page, however long, shows the same sky until its ground is near,
// so following a link doesn't move the stars and the Moon. Past the land's tallest ridge, so none shows.
const REACH = 1.5
const FOOT = 0.8    // about how far down the window the ground stands at the page's foot, everything on it in view

// tall: the canvas's height, which on a phone is the window's with its address bar away: it doesn't change
// as the bar slides, which would paint the land again in the middle of a scroll
export function Frame(opts: { renderer: Renderer, scene: Scene, play: Play, ground: () => number | null, tall: () => number, still: boolean }) {
	let view = { w: 0, h: 0 }
	// the last frame's camera, before its shake: what the screen's points are
	let held = { ground: 0, centre: 0, ppm: 1 }
	// the ground line the last frame was drawn at, as the page had it
	let drawn: number | null = null
	const point: Point = (sx, sy) => ({ x: (sx - held.centre) / held.ppm, y: (held.ground - sy) / held.ppm })
	const hold = () => window.innerHeight * (view.w <= PHONE ? HOLD.phone : HOLD.wide)
	return {
		point: point,
		// how far the screen reaches from a flying rocket, held where it is
		sight(): Sight {
			const ppm = opts.play.ppm()
			return { up: hold() / ppm, down: (view.h - hold()) / ppm, side: view.w / 2 / ppm }
		},
		// whether the page has scrolled the ground since the last frame: the scene has to keep up with it
		moved: () => near(opts.ground(), view.h) !== near(drawn, view.h),
		// Bakes the scene at the page's foot before anyone scrolls there, a sprite a call: painted as it
		// first came into view, it held the page up for a tenth of a second. True once it's all baked, for
		// the window as it is
		warm(t: number): boolean {
			if (view.w === 0 || opts.play.flight()) return false
			const ground = view.h * FOOT
			const cam = Camera({ ppm: opts.play.ppm(), ground: ground, centre: view.w / 2, view: view, base: ground })
			return opts.renderer.warm(p => opts.scene.draw(p, cam, t))
		},
		draw(t: number) {
			const tall = opts.tall()
			if (view.w !== window.innerWidth || view.h !== tall) {
				view = { w: window.innerWidth, h: tall }
				opts.renderer.size(view.w, view.h)
			}
			// with no ground on the page, it's far below: the sky alone
			const line = opts.ground()
			drawn = line
			const base = line === null ? view.h + 100_000 : Math.min(line, view.h * (1 + REACH))
			let ground = base
			let centre = view.w / 2
			const ppm = opts.play.ppm()
			const focus = opts.play.focus()
			if (focus) {
				ground = Math.max(ground, hold() + focus.y * ppm)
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

// the line to a whole pixel, and all the same while it's too far below to move the sky
function near(line: number | null, h: number) {
	return line === null ? null : Math.round(Math.min(line, h * (1 + REACH)))
}
