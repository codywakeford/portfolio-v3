// Where the world is on screen: the ground line's height, the pad's x, and how many pixels a metre is.
// Everything in the world is in metres, altitude up; this turns it into CSS pixels, y down.
//
// Depth: a flight lifts the camera above where the page holds the ground. A layer at depth k moves k
// times as far as the ground does, about the page's ground line and the screen's middle: far hills
// (k < 1) barely move, near clouds (k > 1) rush by. The page's own scrolling moves every layer alike.
export type View = { w: number, h: number }

export function Camera(opts: { ppm: number, ground: number, centre: number, view: View, base?: number }) {
	// where the page holds the ground line; a flight's lift is how far the camera's climbed past it
	const base = opts.base ?? opts.ground
	return {
		ppm: opts.ppm,
		ground: opts.ground,
		centre: opts.centre,
		view: opts.view,
		base: base,
		x: (m: number) => opts.centre + m * opts.ppm,
		y: (alt: number) => opts.ground - alt * opts.ppm,
		// the altitude at the top of the screen, and at the bottom
		top: () => opts.ground / opts.ppm,
		bottom: () => (opts.ground - opts.view.h) / opts.ppm,
		// this camera as a layer at depth k sees it
		depth: (k: number) => Camera({
			ppm: opts.ppm,
			ground: base + (opts.ground - base) * k,
			centre: opts.view.w / 2 + (opts.centre - opts.view.w / 2) * k,
			view: opts.view,
			base: base,
		}),
	}
}

export type Camera = ReturnType<typeof Camera>

// a metre is four and a half pixels near the ground: the barrel rocket stands about 70px tall, small
// enough on the screen that there's sky ahead to read
export const PPM = 4.5
