// Where the world is on screen: the ground line's height, the pad's x, and how many pixels a metre is.
// Everything in the world is in metres, altitude up; this turns it into CSS pixels, y down.
export type View = { w: number, h: number }

export function Camera(opts: { ppm: number, ground: number, centre: number, view: View }) {
	return {
		ppm: opts.ppm,
		ground: opts.ground,
		centre: opts.centre,
		view: opts.view,
		x: (m: number) => opts.centre + m * opts.ppm,
		y: (alt: number) => opts.ground - alt * opts.ppm,
		// the altitude at the top of the screen, and at the bottom
		top: () => opts.ground / opts.ppm,
		bottom: () => (opts.ground - opts.view.h) / opts.ppm,
	}
}

export type Camera = ReturnType<typeof Camera>

// a metre is six pixels near the ground: the starter rocket stands about 410px tall
export const PPM = 6
