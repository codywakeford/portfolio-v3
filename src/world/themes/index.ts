// A theme is how the scene looks, as data: the sky's gradient and its sun, the light every sprite is
// shaded by (shadows leaning one way, lights another), the fog distant layers fade into, the water,
// and the colours the land, the clouds and the lights are drawn in. The level says what's up the sky;
// the theme says what it looks like from the ground. Switching one rebakes every sprite.
import { dusk } from './dusk'
import type { Rgb } from '../picture'

export type Theme = {
	id: string
	name: string
	sky: {
		zenith: Rgb      // straight up
		high: Rgb        // a third of the way down
		low: Rgb         // just above the glow
		horizon: Rgb     // at the horizon, where the light's left
		span: number     // the gradient's height, a share of the screen's height
		lift: number     // px over the land's foot the horizon's glow sits: over the peaks, not behind them
		space: Rgb       // what the sky becomes as the air thins
	}
	sun: {
		x: number        // across the screen, a share of its width
		below: number    // px under the line the sky's glow stands on: low, in the saddle between the peaks
		disc: number     // px, its radius
		haze: number     // how much of its light hangs in the air before the far land, 0 to 1
		color: Rgb
		glow: number     // px the glow reaches
		rays: number     // how strong the rays fanning up from it are
	}
	light: {
		shade: Rgb       // what a sprite's shadows lean to
		key: Rgb         // and its lights
		rim: Rgb         // the light's edge on whatever faces the sun
	}
	fog: Rgb           // what distant land fades into
	water: { tint: Rgb, deep: Rgb, glint: Rgb }
	land: {
		peaks: Rgb       // the far range, before its fog
		snow: Rgb
		range: Rgb       // the nearer mountains
		hills: Rgb
		forest: Rgb
		near: Rgb        // the foreground's silhouettes
		grass: Rgb
		earth: Rgb
		stone: Rgb
		bloom: Rgb[]     // flowers in the grass
	}
	clouds: { lit: Rgb, mid: Rgb, shade: Rgb }
	glow: Rgb          // lit windows, lanterns, fireflies
	stars: number      // how many get through at the ground, 0 to 1
}

export const THEMES: Theme[] = [dusk]
export const THEME = dusk
