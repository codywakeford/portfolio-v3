// Dusk: the sun low in the saddle between the peaks, right behind the pad, its light hanging in the
// haze; peach along the horizon going to rose and plum, all but black overhead, the first stars out. Far
// land is pale and warm, near land dark and violet, so the eye runs down to the rocket.
import type { Theme } from '.'

export const dusk: Theme = {
	id: 'dusk',
	name: 'Dusk',
	sky: {
		zenith: [0.008, 0.01, 0.018],
		high: [0.15, 0.125, 0.3],
		low: [0.6, 0.3, 0.42],
		horizon: [0.96, 0.6, 0.42],
		span: 0.95,
		lift: 190,
		space: [0.003, 0.005, 0.014],
	},
	sun: { x: 0.5, below: 62, disc: 38, haze: 0.5, color: [1, 0.72, 0.42], glow: 420, rays: 0.07 },
	light: { shade: [0.78, 0.72, 1.12], key: [1.1, 1, 0.88], rim: [1, 0.68, 0.46] },
	fog: [0.8, 0.47, 0.47],
	water: { tint: [0.74, 0.66, 0.82], deep: [0.075, 0.06, 0.15], glint: [1, 0.8, 0.56] },
	land: {
		peaks: [0.52, 0.32, 0.46],
		snow: [0.96, 0.78, 0.76],
		range: [0.32, 0.2, 0.37],
		hills: [0.17, 0.115, 0.25],
		forest: [0.085, 0.065, 0.15],
		near: [0.03, 0.026, 0.065],
		grass: [0.12, 0.13, 0.17],
		earth: [0.17, 0.115, 0.17],
		stone: [0.27, 0.21, 0.29],
		bloom: [[0.92, 0.5, 0.55], [1, 0.8, 0.45], [0.66, 0.56, 0.9]],
	},
	clouds: { lit: [1, 0.72, 0.56], mid: [0.7, 0.4, 0.5], shade: [0.26, 0.18, 0.34] },
	glow: [1, 0.74, 0.42],
	stars: 0.35,
}
