// How the dev tiles paint: one piece of art fitted to its tile, or the world from an altitude.
import type { Art } from '../world/art'
import { Camera, PPM } from '../world/camera'
import type { Scene } from '../world/scene'
import type { Picture } from '../world/picture'
import type { View } from './gallery'

// art that moves is baked as a loop of frames: 12, two seconds round
const FRAMES = 12
const FPS = 6

export function fitArt(art: Art) {
	return (p: Picture, view: View, t: number) => {
		const s = Math.min((view.w - 28) / art.size.w, (view.h - 28) / art.size.h)
		const foot = view.h - 14 - Math.max(0, (view.h - 28 - art.size.h * s) / 2)
		const frame = Math.floor(t * FPS) % FRAMES
		p.sprite(`${art.id}:${view.w}x${view.h}:${frame}`, { w: view.w, h: view.h, x: view.w / 2, y: foot }, ctx => {
			ctx.scale(s, s)
			art.draw(ctx, frame / FPS)
		}, view.w / 2, foot)
	}
}

// the world seen with the camera's lower edge at an altitude; at 0 the ground sits near the bottom
export function fromAltitude(scene: Scene, alt: () => number) {
	return (p: Picture, view: View, t: number) => {
		const ground = view.h - 90 + alt() * PPM
		scene.draw(p, Camera({ ppm: PPM, ground: ground, centre: view.w / 2, view: view }), t)
	}
}
