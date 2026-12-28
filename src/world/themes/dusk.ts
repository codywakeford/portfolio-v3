// Dusk: the sun just set behind the far peaks, the afterglow orange along the horizon going to rose,
// violet and deep blue overhead, the first stars out. Lit edges are warm, shadows lean violet.
import type { Theme } from '.'

export const dusk: Theme = {
	id: 'dusk',
	name: 'Dusk',
	sky: {
		zenith: [0.017, 0.03, 0.085],
		high: [0.13, 0.12, 0.3],
		low: [0.56, 0.27, 0.42],
		horizon: [1, 0.56, 0.32],
		span: 0.95,
		lift: 250,
		space: [0.003, 0.005, 0.014],
	},
	sun: { x: 0.3, below: 30, color: [1, 0.7, 0.38], glow: 480, rays: 0.07 },
	light: { shade: [0.78, 0.72, 1.18], key: [1.12, 1, 0.86], rim: [1, 0.66, 0.42], from: -1 },
	fog: [0.62, 0.38, 0.52],
	water: { tint: [0.5, 0.48, 0.78], deep: [0.04, 0.05, 0.12], glint: [1, 0.78, 0.5] },
	land: {
		peaks: [0.3, 0.24, 0.42],
		snow: [0.86, 0.76, 0.88],
		range: [0.16, 0.13, 0.27],
		hills: [0.09, 0.09, 0.18],
		forest: [0.04, 0.06, 0.1],
		grass: [0.11, 0.2, 0.19],
		earth: [0.22, 0.14, 0.13],
		stone: [0.46, 0.4, 0.5],
		bloom: [[1, 0.62, 0.7], [1, 0.86, 0.45], [0.7, 0.62, 1]],
	},
	clouds: { lit: [1, 0.66, 0.52], mid: [0.62, 0.36, 0.52], shade: [0.2, 0.15, 0.32] },
	glow: [1, 0.77, 0.47],
	stars: 0.35,
}
