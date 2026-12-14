// What comes out of an engine, by what it burns, coloured as the real thing is: sugar's orange flame in
// grey-white smoke; black powder's sparks; perchlorate white-hot in a dense white cloud (the aluminium
// in it); alcohol's pale blue flame tipped orange; kerosene's bright yellow-orange going to soot;
// methane's clean blue-violet; hydrogen near invisible, a faint blue with shock diamonds; hydrazine and
// acid's red-brown haze; and past chemistry, a nuclear engine's hot hydrogen, a fusion drive's violet
// plasma, an antimatter drive's white glare. Chemical exhaust is what the fitted fuel decides
// (figures.ts); the rest is the engine's own.
import type { Rgb } from '../world/picture'

export type Look = {
	hot: Rgb          // a puff as it leaves the nozzle
	cold: Rgb         // and as it fades
	life: number      // s a puff lasts
	speed: number     // m/s it leaves at
	rate: number      // puffs a second at full power
	alpha: number
	sparks: number    // the share of puffs that are sparks: bright, longer, falling
	chemical: boolean // something burning: the fitted fuel decides it
	// the flame itself: how long for its nozzle's width, how far it spreads, its white core and the
	// colour it burns to, shock diamonds down it (how many; 0, none), and how much light it throws
	flame: { long: number, wide: number, core: Rgb, color: Rgb, diamonds: number, light: number }
	smoke: Rgb        // what it adds to the cloud it throws up off the pad
}

export const EXHAUST = {
	sugar: {
		hot: [1, 0.6, 0.25], cold: [0.62, 0.6, 0.6], life: 1.5, speed: 14, rate: 160, alpha: 0.85, sparks: 0, chemical: true,
		flame: { long: 4.8, wide: 1.25, core: [1, 0.92, 0.7], color: [1, 0.5, 0.16], diamonds: 0, light: 0.48 }, smoke: [0.7, 0.68, 0.66],
	},
	powder: {
		hot: [1, 0.78, 0.35], cold: [0.46, 0.44, 0.43], life: 1.2, speed: 16, rate: 150, alpha: 0.85, sparks: 0.18, chemical: true,
		flame: { long: 3.9, wide: 1.4, core: [1, 0.95, 0.75], color: [1, 0.62, 0.2], diamonds: 0, light: 0.48 }, smoke: [0.5, 0.48, 0.47],
	},
	perchlorate: {
		hot: [1, 0.97, 0.86], cold: [0.88, 0.88, 0.9], life: 1.8, speed: 18, rate: 200, alpha: 0.9, sparks: 0, chemical: true,
		flame: { long: 6.3, wide: 1.2, core: [1, 1, 0.96], color: [1, 0.82, 0.45], diamonds: 0, light: 0.72 }, smoke: [0.95, 0.94, 0.92],
	},
	alcohol: {
		hot: [0.96, 0.7, 0.42], cold: [0.45, 0.55, 1], life: 0.45, speed: 32, rate: 200, alpha: 0.6, sparks: 0, chemical: true,
		flame: { long: 5.4, wide: 0.9, core: [0.85, 0.9, 1], color: [0.5, 0.62, 1], diamonds: 3, light: 0.36 }, smoke: [0.8, 0.82, 0.88],
	},
	kerosene: {
		hot: [1, 0.86, 0.48], cold: [0.4, 0.22, 0.14], life: 0.7, speed: 30, rate: 220, alpha: 0.95, sparks: 0, chemical: true,
		flame: { long: 6.9, wide: 1.15, core: [1, 0.96, 0.8], color: [1, 0.6, 0.18], diamonds: 2, light: 0.66 }, smoke: [0.34, 0.28, 0.26],
	},
	methane: {
		hot: [0.8, 0.72, 1], cold: [0.38, 0.3, 0.95], life: 0.45, speed: 38, rate: 200, alpha: 0.75, sparks: 0, chemical: true,
		flame: { long: 7.2, wide: 0.95, core: [0.92, 0.88, 1], color: [0.48, 0.38, 1], diamonds: 4, light: 0.54 }, smoke: [0.82, 0.82, 0.9],
	},
	hydrogen: {
		hot: [0.86, 0.92, 1], cold: [0.5, 0.58, 1], life: 0.35, speed: 42, rate: 180, alpha: 0.45, sparks: 0, chemical: true,
		flame: { long: 7.5, wide: 0.8, core: [0.95, 0.97, 1], color: [0.55, 0.65, 1], diamonds: 5, light: 0.42 }, smoke: [0.95, 0.96, 1],
	},
	hypergolic: {
		hot: [1, 0.58, 0.3], cold: [0.55, 0.26, 0.14], life: 1.0, speed: 28, rate: 190, alpha: 0.8, sparks: 0, chemical: true,
		flame: { long: 5.4, wide: 1.1, core: [1, 0.8, 0.6], color: [0.95, 0.42, 0.2], diamonds: 2, light: 0.54 }, smoke: [0.6, 0.36, 0.26],
	},
	nuclear: {
		hot: [1, 0.9, 1], cold: [0.6, 0.5, 0.95], life: 0.4, speed: 50, rate: 170, alpha: 0.5, sparks: 0, chemical: false,
		flame: { long: 8.4, wide: 0.75, core: [1, 1, 1], color: [0.78, 0.66, 1], diamonds: 4, light: 0.72 }, smoke: [0.92, 0.9, 1],
	},
	fusion: {
		hot: [1, 0.62, 1], cold: [0.5, 0.22, 1], life: 0.55, speed: 60, rate: 230, alpha: 0.9, sparks: 0.05, chemical: false,
		flame: { long: 10.5, wide: 0.6, core: [1, 0.9, 1], color: [0.82, 0.32, 1], diamonds: 6, light: 0.96 }, smoke: [0.8, 0.7, 1],
	},
	antimatter: {
		hot: [1, 1, 1], cold: [0.4, 0.85, 1], life: 0.6, speed: 70, rate: 240, alpha: 1, sparks: 0.12, chemical: false,
		flame: { long: 12.0, wide: 0.55, core: [1, 1, 1], color: [0.4, 0.9, 1], diamonds: 7, light: 1.2 }, smoke: [0.85, 0.97, 1],
	},
	gas: {
		hot: [0.92, 0.96, 1], cold: [0.6, 0.66, 0.78], life: 0.35, speed: 40, rate: 200, alpha: 0.6, sparks: 0, chemical: false,
		flame: { long: 0.0, wide: 0, core: [1, 1, 1], color: [1, 1, 1], diamonds: 0, light: 0.0 }, smoke: [0.9, 0.92, 0.95],
	},
} satisfies Record<string, Look>

export type Exhaust = keyof typeof EXHAUST
