// How the dev tiles paint: one piece of art fitted to its tile, or the world from an altitude.
import type { Art } from '../world/art'
import { Camera, PPM } from '../world/camera'
import type { Scene } from '../world/scene'
import type { Brushes } from '../world/brush'
import type { View } from './gallery'

// art is what you look at, so it's drawn in the detail layer
export function fitArt(art: Art) {
	return (b: Brushes, view: View, t: number) => {
		const ctx = b.detail.ctx
		const s = Math.min((view.w - 28) / art.size.w, (view.h - 28) / art.size.h)
		ctx.save()
		ctx.translate(view.w / 2, view.h - 14 - Math.max(0, (view.h - 28 - art.size.h * s) / 2))
		ctx.scale(s, s)
		art.draw(ctx, t)
		ctx.restore()
	}
}

// the world seen with the camera's lower edge at an altitude; at 0 the ground sits near the bottom
export function fromAltitude(scene: Scene, alt: () => number) {
	return (b: Brushes, view: View, t: number) => {
		const ground = view.h - 90 + alt() * PPM
		scene.draw(b, Camera({ ppm: PPM, ground: ground, centre: view.w / 2, view: view }), t)
	}
}
