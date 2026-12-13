import type { Rgb } from '../levels'

// Every colour the art uses, by what it is, 0–1.
export const C = {
	hull: [0.88, 0.9, 0.93],
	steel: [0.6, 0.64, 0.7],
	dark: [0.22, 0.24, 0.28],
	black: [0.09, 0.1, 0.12],
	foam: [0.9, 0.48, 0.2],
	solid: [0.62, 0.63, 0.66],
	reactor: [0.34, 0.36, 0.4],
	hazard: [0.98, 0.8, 0.2],
	ion: [0.4, 0.7, 1],
	accent: [0.42, 0.66, 1],
	flame: [1, 0.62, 0.2],
	core: [1, 0.95, 0.82],
	gold: [1, 0.78, 0.28],
	can: [0.9, 0.24, 0.2],
	crate: [0.5, 0.42, 0.32],
	concrete: [0.3, 0.31, 0.34],
	tower: [0.42, 0.45, 0.5],
	beacon: [1, 0.25, 0.2],
	lamp: [1, 0.88, 0.65],
	moon: [0.82, 0.8, 0.74],
	panel: [0.25, 0.45, 0.85],
	bird: [0.45, 0.47, 0.52],
	balloon: [0.92, 0.92, 0.95],
	meteor: [1, 0.7, 0.35],
} satisfies Record<string, Rgb>
